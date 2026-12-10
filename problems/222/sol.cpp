#include <cstdio>
struct Pt{long long x,y;};
int main(){int n;scanf("%d",&n);Pt b{0,0};int bi=0;long long bd=-1;for(int i=1;i<=n;i++){Pt p;scanf("%lld %lld",&p.x,&p.y);long long d=p.x*p.x+p.y*p.y;if(d>bd){bd=d;b=p;bi=i;}}printf("%d %lld %lld\n",bi,b.x,b.y);}
