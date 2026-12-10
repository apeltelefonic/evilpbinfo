#include <cstdio>
#include <algorithm>
typedef long long ll;
int sg(ll x){return (x>0)-(x<0);}
int cr(ll ax,ll ay,ll bx,ll by,ll cx,ll cy){return sg((bx-ax)*(cy-ay)-(by-ay)*(cx-ax));}
bool on(ll ax,ll ay,ll bx,ll by,ll px,ll py){return std::min(ax,bx)<=px&&px<=std::max(ax,bx)&&std::min(ay,by)<=py&&py<=std::max(ay,by);}
int main(){int q;scanf("%d",&q);while(q--){ll a,b,c,d,e,f,g,h;scanf("%lld %lld %lld %lld %lld %lld %lld %lld",&a,&b,&c,&d,&e,&f,&g,&h);
int d1=cr(a,b,c,d,e,f),d2=cr(a,b,c,d,g,h),d3=cr(e,f,g,h,a,b),d4=cr(e,f,g,h,c,d);bool ok=false;
if(d1*d2<0&&d3*d4<0)ok=true;else if(!d1&&on(a,b,c,d,e,f))ok=true;else if(!d2&&on(a,b,c,d,g,h))ok=true;else if(!d3&&on(e,f,g,h,a,b))ok=true;else if(!d4&&on(e,f,g,h,c,d))ok=true;puts(ok?"DA":"NU");}}
