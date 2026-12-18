 const grad=g.createRadialGradient(.5*W,.45*H,.19*H,.5*W,.47*H,.68*H)
 grad.addColorStop(0,'#030a1600');grad.addColorStop(1,dark?'#050b1bd6':'#090a282f');g.fillStyle=grad;g.fillRect(0,0,W,H)
 const tag=(s,color='#ffe376')=>text(s,H*.222,H*.041,color,W*.78)
 if(thumb){text('TIẾNG KÊU CỨU',544,87,'#fff',744);text('TỪ HÔM QUA?!',653,94,'#ffbc38',746)}
 else{
 if(i===1)tag(u<.39?'HÔM NAY':'24 GIỜ SAU')
 if(i===12)tag('15:58')
 if(i===13)tag('HÔM QUA')
 if(i===14)tag('16:00')
 if(i===18)tag(u<.5?'RẼ TRÁI':'RẼ PHẢI')
 if(i===31)tag('24 GIỜ TRƯỚC')
 if(i===45)tag('CHIỀU HÔM SAU')
 if([35,36,37,38,39].includes(i)){
 const j=i<38?0:2
 for(let k=0;k<2;k++){
 let n=hits[j+k].filter(a=>a<=t).length
 if(!n)continue
 const color=k?'#78f2ff':'#ffcf56'
 text((k?'ĐÁP  ':'GÕ  ')+n,H*(.191+.067*k),H*.036,color,W*.72)
 }}
 captions(t)
 }
}
st.start(update)
</script></body></html>
