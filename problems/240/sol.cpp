#include <cstdio>
#include <vector>
#include <numeric>
std::vector<int>p;int f(int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;}
int main(){int n,m;scanf("%d %d",&n,&m);p.resize(n+1);std::iota(p.begin(),p.end(),0);int c=n;for(int i=0;i<m;i++){int x,y;scanf("%d %d",&x,&y);x=f(x);y=f(y);if(x!=y){p[x]=y;c--;}}printf("%d\n",c);}
