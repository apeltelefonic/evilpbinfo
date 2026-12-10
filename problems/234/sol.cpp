#include <cstdio>
#include <vector>
#include <numeric>
std::vector<int>p;int f(int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;}
int main(){int n,m;scanf("%d %d",&n,&m);p.resize(n+1);std::iota(p.begin(),p.end(),0);bool cyc=false;for(int i=0;i<m;i++){int x,y;scanf("%d %d",&x,&y);x=f(x);y=f(y);if(x==y)cyc=true;else p[x]=y;}puts(cyc?"DA":"NU");}
