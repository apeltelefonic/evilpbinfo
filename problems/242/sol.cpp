#include <cstdio>
#include <vector>
#include <numeric>
std::vector<int>p,sz;int f(int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;}
int main(){int n,m;scanf("%d %d",&n,&m);p.resize(n+1);sz.assign(n+1,1);std::iota(p.begin(),p.end(),0);for(int i=0;i<m;i++){int x,y;scanf("%d %d",&x,&y);x=f(x);y=f(y);if(x!=y){p[x]=y;sz[y]+=sz[x];}}
int b=0,c=0;for(int i=1;i<=n;i++)if(f(i)==i){if(sz[i]>b){b=sz[i];c=1;}else if(sz[i]==b)c++;}printf("%d %d\n",b,c);}
