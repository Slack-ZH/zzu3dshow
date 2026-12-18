import('./app3d.js?v=3').catch(error=>{
 console.error(error);
 const loading=document.querySelector('#loading');
 if(loading){loading.textContent='三维场景加载失败：请使用本地服务地址打开，并确认浏览器支持 WebGL 2。';let link=document.createElement('a');link.href='assets/campus-map.jpg';link.textContent='查看官网地图原图';link.style.display='block';loading.append(link)}
});
