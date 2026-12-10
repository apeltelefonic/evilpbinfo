#include <cstdio>
#include <vector>
struct E{int x,y;long long c;};
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<E>e(m);for(auto&x:e)scanf("%d %d %lld",&x.x,&x.y,&x.c);std::vector<long long>d(n+1,0);bool ch=true;
for(int it=0;it<n&&ch;it++){ch=false;for(auto&x:e)if(d[x.x]+x.c<d[x.y]){d[x.y]=d[x.x]+x.c;ch=true;}}puts(ch?"DA":"NU");}
