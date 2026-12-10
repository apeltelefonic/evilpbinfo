#include <cstdio>
typedef long long ll;typedef __int128 L;
ll eg(ll a,ll b,L&x,L&y){if(!b){x=1;y=0;return a;}L x1,y1;ll g=eg(b,a%b,x1,y1);x=y1;y=x1-(L)(a/b)*y1;return g;}
int main(){int q;scanf("%d",&q);while(q--){ll a,b,m;scanf("%lld %lld %lld",&a,&b,&m);L x,y;ll g=eg(a,m,x,y);if(b%g){puts("-1");continue;}ll mm=m/g;L inv=((x%mm)+mm)%mm;L r=(L)(b/g)%mm*inv%mm;printf("%lld\n",(ll)r);}}
