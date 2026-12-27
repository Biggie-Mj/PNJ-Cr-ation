"""Convertit le registre Excel v3 en base privée Visages, sans modifier le classeur."""
import collections
import json
import re
import sys
import zipfile
import posixpath
from pathlib import Path
import xml.etree.ElementTree as ET

def read(path):
    with zipfile.ZipFile(path) as z:
        def xml(name):
            return ET.fromstring(z.read(name))
        def rich(node):
            return ''.join(t.text or '' for t in node.iter() if t.tag.endswith('}t'))
        strings = [rich(i) for i in xml('xl/sharedStrings.xml')] if 'xl/sharedStrings.xml' in z.namelist() else []
        links = {x.get('Id'):posixpath.normpath(posixpath.join('xl', x.get('Target'))).lstrip('/')
                 for x in xml('xl/_rels/workbook.xml.rels')}
        out = {}
        for sheet in xml('xl/workbook.xml').find('{*}sheets'):
            rel = next(v for k,v in sheet.attrib.items() if k.endswith('}id'))
            a = out[sheet.get('name')] = {}
            for row in xml(links[rel]).find('{*}sheetData'):
                values = [''] * 14
                for c in row.findall('{*}c'):
                    col = re.match('[A-Z]+', c.get('r')).group()
                    if len(col)>1 or col>'N':
                        continue
                    v = c.findtext('{*}v','')
                    if c.get('t')=='s':
                        v = strings[int(v)]
                    if c.get('t')=='inlineStr':
                        v = rich(c)
                    values[ord(col)-65] = v
                a[int(row.get('r'))] = values
        return out

def convert(path):
    workbook = read(path)
    def rows(name,start=7):
        return [v for i,v in workbook[name].items() if i>=start and v[1]]
    anchors = [x[1:7] for x in rows('Repères',8) if x[2] in list('12345') and x[1] in workbook]
    groups = {}
    for g,*_ in anchors:
        if g in groups:
            continue
        data = sorted(rows(g),key=lambda x:int(x[1]))
        if [int(x[1]) for x in data]!=list(range(1,201)):
            raise ValueError('Index d200 invalide pour '+g)
        groups[g]=[x[2:6] for x in data]
    labels = {}
    sheets = {}
    for x in rows('Banques PNJ',10):
        if '-' not in x[4] or x[1]=='Suivi':
            continue
        code=x[4].split('-')[0]
        labels['RUM' if code.startswith('RUM') else code]=x[2]
        sheets[x[1]]=True
    banks=collections.defaultdict(list)
    for k in sheets:
        for x in rows(k):
            p=x[1].split('-')[0]
            if p.startswith('RUM'):
                p='RUM'
            text,meta=x[3:5]
            if p=='MET':
                meta=' · '.join([x[2],*x[4:8]])
            if p=='PR':
                text=f'{x[2]} · CA {x[4]} · {x[5]} PV · PP {x[6]} · {x[11]} +{x[12]} · {x[13]}'
                meta=f'{x[3]} · Intuition {x[7]} / Persuasion {x[8]} / Tromperie {x[9]} / Intimidation {x[10]}'
            if p=='ARC':
                text,meta=' · '.join(x[3:6]),x[2]
            if p=='GEO':
                text,meta=x[4],x[3]
            if p in ['ORG','FOI']:
                meta=' · '.join([x[2],x[4],x[5]])
            banks[p].append([x[1],text,meta])
    if set(labels)!=set(banks) or len(anchors)!=5*len(groups):
        raise ValueError('Index incomplet, vérifier les repères et les banques')
    labels['RUM']=labels.pop('RUM')
    return dict(groups=groups,labels=labels,banks=banks,rep=anchors)

if __name__=='__main__':
    data=convert(sys.argv[1])
    target=Path(sys.argv[2] if len(sys.argv)>2 else 'registre.json')
    if target.suffix!='.json':
        raise ValueError('La cible doit être un fichier JSON')
    target.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print(len(data['groups']),'groupes et',len(data['banks']),'banques')
