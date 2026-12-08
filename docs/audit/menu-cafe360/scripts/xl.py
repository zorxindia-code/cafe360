import openpyxl,glob,json,sys
out={}
for f in sorted(glob.glob(sys.argv[1]+"/*.xlsx")):
    wb=openpyxl.load_workbook(f,data_only=True,read_only=True)
    for ws in wb.worksheets:
        rows=[[c for c in r] for r in ws.iter_rows(values_only=True) if any(c is not None for c in r)]
        key=f.split("/")[-1]+"|"+ws.title
        out[key]=rows
        print("##",key,"|",len(rows),"rows")
        for r in rows[:5]: print("  ",r)
json.dump(out,open("xl.json","w"),default=str,ensure_ascii=False)
