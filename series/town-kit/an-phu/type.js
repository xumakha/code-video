let loading
export function loadSignFont(){
 if(!loading){
  const font=new FontFace('Montserrat','url(/valley-ta/Montserrat-Black.ttf)',{weight:'900'})
  loading=font.load().then(f=>{document.fonts.add(f);return f})
 }
 return loading
}

// Size and align using the rendered Vietnamese accents, including stacked diacritics.
export function lettering(ctx, text, fraction=.89) {
 const {width,height}=ctx.canvas
 const title=text.normalize('NFC')
 ctx.textBaseline='alphabetic'
 ctx.textAlign='left'
 ctx.font='900 100px Montserrat'
 let m=ctx.measureText(title)
 const size=Math.min(100*width*fraction/m.width,100*height*.71/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
 ctx.font='900 '+size+'px Montserrat'
 m=ctx.measureText(title)
 ctx.fillText(title,(width-m.width)*.5,(height+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
}
