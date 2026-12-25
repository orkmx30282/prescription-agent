import csv,glob,sys,subprocess,math,re,unicodedata
from openpyxl import Workbook
from openpyxl.styles import PatternFill,Alignment,Font
from openpyxl.utils import get_column_letter as L
from openpyxl.formatting.rule import FormulaRule
ROOT,OUT=sys.argv[1:3]
rd=lambda f:list(csv.reader(open(f'{ROOT}/data/{f}',encoding='utf-8-sig',newline='')))
git=lambda *a:subprocess.run(['git','-C',ROOT,*a],capture_output=True,text=True).stdout.strip()
HEAD=PatternFill('solid',fgColor='F3F3F3'); wb=Workbook(); S=wb.active; S.title='まとめ'
num=re.compile(r'-?\d+(\.\d+)?$')
def wlen(t): return sum(2 if unicodedata.east_asian_width(c) in 'WF' else 1 for c in t)
def put(name,head,rows,widths,numeric=(),status=None):
    ws=wb.create_sheet(name); ws.append(head)
    for r in rows:
        ws.append([int(c.replace(',','')) if i in numeric and re.fullmatch(r'\d[\d,]*',c) else (c or None) for i,c in enumerate(r)])
    for i,w in enumerate(widths): ws.column_dimensions[L(i+1)].width=w
    for c in ws[1]: c.fill=HEAD; c.alignment=Alignment(wrap_text=True,vertical='top')
    for r,row in enumerate(ws.iter_rows(min_row=2),2):
        n=1
        for c in row:
            if isinstance(c.value,str):
                c.data_type='s'; c.alignment=Alignment(wrap_text=True,vertical='top')
                n=max(n,sum(math.ceil((wlen(p) or 1)/(widths[c.column-1]*1.0)) for p in c.value.split('\n')))
            else: c.alignment=Alignment(vertical='top')
        ws.row_dimensions[r].height=(12*min(n,8)+9)
    ws.freeze_panes='A2'; ws.auto_filter.ref=ws.dimensions
    for col in status or ():
        rng=f'{col}2:{col}{len(rows)+1}'
        for color,words in (('D9EAD3',('済','カバー','correct','corrected')),('FFF2CC',('一部','main point checked','partly checked','source not found','needs recheck')),('F4CCCC',('未','未対応'))):
            ws.conditional_formatting.add(rng,FormulaRule(formula=['OR('+','.join(f'{col}2="{w}"' for w in words)+')'],fill=PatternFill('solid',bgColor=color)))
    return len(rows)+1
def simple(name,f,widths,numeric=(),status=None,head=None):
    r=rd(f); return put(name,head or r[0],r[1:],widths,numeric,status)
n={}
n['risk']=simple('リスク一覧','coverage/risk_map.csv',[20,24,34,10,10,30,60],(),('D','E'))
n['real']=simple('実際の事例','coverage/real_cases.csv',[14,40,9,16,38,16],(2,),('D',))
n['stat']=simple('相談統計','coverage/complaint_stats.csv',[24,9,8,7,34,12,36,10,46,40],(2,3,5),('H',))
n['case']=simple('テスト事例','coverage/test_case_records.csv',[9,8,44,30,50,28,18,14,40,10,20])
# samples in one table
idx=rd('coverage/samples/index.csv')[1:]; sr=[]
ID=['事故ID','Incident ID','Scam ID','Event ID','VCDBのID','報告番号','ID','#']; DT=['登録日','報告日','発生日','発生年']
KD=['品目(データバンクの表記)','BBBの分類','種類・州','事故の型(OSHA)','VERISの行為','製品の種類']; TX=['タイトル(AIID、英語)','概要(VCDB、英語)','被害']; ME=['KBの分野・メモ','未対応の種類']
for i in idx:
    t=rd('coverage/'+i[1]); h=t[0]; left=set(h)-set(ID+DT+KD+TX+ME+['判定','リンク']); assert not left,left
    p=lambda r,ks: next((r[h.index(k)] for k in ks if k in h),'')
    for r in t[1:]: sr.append([i[0],p(r,ID),p(r,DT),p(r,KD),p(r,TX),p(r,['判定']),p(r,ME),p(r,['リンク'])])
n['samp']=put('標本の判定',['標本','番号・ID','日付・年','種類','概要','判定','KBの分野・未対応の種類','リンク'],sr,[18,18,13,36,50,24,32,34],(),('F',))
simple('通知型の盾','coverage/notification_detection.csv',[7,26,14,80],(0,))
simple('道具の調査','coverage/tool_search.csv',[7,26,26,54,40,9,50],(0,))
n['src']=simple('出典の点検','SOURCE_CHECKS.csv',[7,24,17,18,60,17,56,40,13,50],(0,),('F',),['番号','分類','場所','事実の種類','点検した文','結果','根拠','出典URL','点検日','メモ'])
n['pos']=simple('盾の位置','SHIELD_PLACEMENT.csv',[7,24,13,9,40,44,13,60,16],(0,),None,['番号','分類','立場','関門','脅威','盾','種類','盾の文','出る始点'])
n['run']=simple('実モデルテスト','TEST_RUNS.csv',[18,12,9,12,14,11,9,11,12,14,34,36],(2,3,5,6,7,8,9),None,['日時(日本)','版','分類数','事例の総数','種類','実行した件数','合格','判定なし','KB外の実行','KB外の合格','不合格のID','結果の場所'])
# summary with live formulas
for c,w in zip('ABCDEFGHI',[34,12,12,12,12,14,12,12,16]): S.column_dimensions[c].width=w
row=1
def line(v): 
    global row
    S.append(v); row+=1
def title(t): line([t]); S.cell(row-1,1).font=Font(bold=True,size=12)
def header(v):
    line(v)
    for c in S[row-1]:
        if c.value: c.fill=HEAD; c.alignment=Alignment(wrap_text=True)
def total():
    for c in S[row-1]: c.font=Font(bold=True)
dirty=git('status','--short')
line(['処方箋 KB 記録一覧(閲覧用)']); S['A1'].font=Font(bold=True,size=14)
line([f'正本はリポジトリ(版 {git("rev-parse","--short","HEAD")}、{__import__("datetime").date.today()} 作成)。この表には書き込まない。直すときは正本を直して作り直す。'])
if dirty: line(['「出典の点検」だけは、main にまだ入れていない 12/22 の点検結果を含む。'])
line([])
title('リスク一覧のカバー率'); header(['大分類','リスク数','済','一部','未','対象外・該当なし','カバー率'])
E=n['risk']; g=[]; 
for r in rd('coverage/risk_map.csv')[1:]:
    if r[0] not in g: g.append(r[0])
a=row
pc=[]
for x in g:
    k=row; both=lambda w:f"COUNTIFS('リスク一覧'!$A$2:$A${E},$A{k},'リスク一覧'!$D$2:$D${E},\"{w}\")+COUNTIFS('リスク一覧'!$A$2:$A${E},$A{k},'リスク一覧'!$E$2:$E${E},\"{w}\")"
    line([x,f"=COUNTIF('リスク一覧'!$A$2:$A${E},$A{k})",'='+both('済'),'='+both('一部'),'='+both('未'),f'=2*B{k}-C{k}-D{k}-E{k}',f'=(C{k}+D{k}/2)/(C{k}+D{k}+E{k})']); pc.append(('G',k))
k=row; line(['全体']+[f'=SUM({c}{a}:{c}{k-1})' for c in 'BCDEF']+[f'=(C{k}+D{k}/2)/(C{k}+D{k}+E{k})']); total(); pc.append(('G',k)); line(['カバー率=(済+一部の半分)÷(済+一部+未)']); line([])
title('実際の事例'); header(['地域','件数','カバー','意図的に外した','未対応','カバー率']); E=n['real']; a=row
for lab,cond in(('日本','"日本"'),('日本以外','"<>日本"')):
    k=row; f=lambda w:f"=COUNTIFS('実際の事例'!$F$2:$F${E},{cond},'実際の事例'!$D$2:$D${E},\"{w}\")"
    line([lab,f"=COUNTIF('実際の事例'!$F$2:$F${E},{cond})",f('カバー'),f('意図的に外した'),f('未対応'),f'=C{k}/(C{k}+E{k})']); pc.append(('F',k))
k=row; line(['全体']+[f'=SUM({c}{a}:{c}{k-1})' for c in 'BCDE']+[f'=C{k}/(C{k}+E{k})']); total(); pc.append(('F',k)); line([])
title('無作為に選んだ標本'); header(['標本','件数','対象外','対象','カバー','未対応','カバー率','95%区間 下','95%区間 上']); E=n['samp']
for i in idx:
    k=row; f=lambda w:f"=COUNTIFS('標本の判定'!$A$2:$A${E},$A{k},'標本の判定'!$F$2:$F${E},\"{w}\")"
    W=lambda s:f'=(E{k}/D{k}+1.96^2/(2*D{k}){s}1.96*SQRT(E{k}/D{k}*(1-E{k}/D{k})/D{k}+1.96^2/(4*D{k}^2)))/(1+1.96^2/D{k})'
    line([i[0],f"=COUNTIF('標本の判定'!$A$2:$A${E},$A{k})",f('対象外'),f'=B{k}-C{k}',f('カバー*'),f('未対応'),f'=E{k}/D{k}',W('-'),W('+')]); pc+= [('G',k),('H',k),('I',k)]
line(['末尾が _1 の標本は抜けを探すために使ったもの。今の KB の目安は _2 のほう。']); line(['saferproducts_1 のカバーには、盾がリコール通知だけの63件を含む。']); line(['判定は AI(Claude)が1件ずつ読んで行い、別の人の確認はしていない。']); line([])
title('相談・詐欺の統計'); header(['出典','分類数','カバー','一部','未対応','対象外','カバー率']); E=n['stat']; a=row; g=[]
for r in rd('coverage/complaint_stats.csv')[1:]:
    if r[0] not in g: g.append(r[0])
for x in g:
    k=row; f=lambda w:f"=COUNTIFS('相談統計'!$A$2:$A${E},$A{k},'相談統計'!$H$2:$H${E},\"{w}\")"
    line([x,f"=COUNTIF('相談統計'!$A$2:$A${E},$A{k})",f('カバー'),f('一部'),f('未対応'),f('対象外'),f'=(C{k}+D{k}/2)/(C{k}+D{k}+E{k})']); pc.append(('G',k))
k=row; line(['全体']+[f'=SUM({c}{a}:{c}{k-1})' for c in 'BCDEF']+[f'=(C{k}+D{k}/2)/(C{k}+D{k}+E{k})']); total(); pc.append(('G',k)); line([])
title('出典の点検'); header(['結果','行数','意味']); E=n['src']; a=row
for w,m in(('correct','正しい'),('corrected','直した'),('main point checked','中心は確認済み'),('partly checked','中心が未確認'),('source not found','出典が見つからない'),('no product, law or figure','照らし合わせる製品・法律・数字がない'),('needs recheck','文が変わり、再確認が必要'),('not checked','未点検')):
    line([w,f"=COUNTIF('出典の点検'!$F$2:$F${E},$A{row})",m])
k=row; line(['合計',f'=SUM(B{a}:B{k-1})']); total(); line([])
title('そのほかの件数'); header(['記録','件数'])
line(['テスト事例の記録',f"=COUNTA('テスト事例'!$C$2:$C${n['case']})"]); line(['盾の位置(関門ごとの行)',f"=COUNT('盾の位置'!$A$2:$A${n['pos']})"]); line(['実モデルテストの回数',f"=COUNTA('実モデルテスト'!$A$2:$A${n['run']})"])
for c,k in pc: S[f'{c}{k}'].number_format='0.0%' if c in 'FG' else '0%'
wb.save(OUT)
