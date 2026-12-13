import json
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as playwright:
    browser=playwright.chromium.launch(executable_path='/usr/bin/chromium',headless=True)
    page=browser.new_page()
    report=page.evaluate("""async fixtures=>{
      const results={}
      async function pixels(d,size){
        const canvas=document.createElement('canvas')
        canvas.width=canvas.height=size
        const ctx=canvas.getContext('2d')
        const img=new Image()
        const markup='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 -960 960 960"><path d="'+d+'"/></svg>'
        img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup)
        await img.decode()
        ctx.drawImage(img,0,0)
        return ctx.getImageData(0,0,size,size).data
      }
      for(const row of fixtures) {
        const values={}
        for(const size of [24,48,96]){
          const a=await pixels(row.old,size)
          const b=await pixels(row.now,size)
          const c=await pixels(row.small,size)
          let big=0,small=0,ink=0
          for(let i=3;i<a.length;i+=4){big+=Math.abs(a[i]-b[i]);small+=Math.abs(a[i]-c[i]);ink+=a[i]}
          if(!ink)throw Error('Empty reference')
          values[size]={opsz48:big,opsz24:small}
        }
        results[row.name]={style:row.style,wght:row.wght,deltas:values}
      }
      return results
    }""",json.load(open('fixtures.json')))
    report['chromium']=browser.version
    print(report)
    Path('chromium.json').write_text(json.dumps(report,indent=2))
    browser.close()
