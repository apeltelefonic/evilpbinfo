#include <cstdio>
#include <vector>
#include <numeric>
std::vector<int>p;int f(int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;}
int main(){int n,m;scanf("%d %d",&n,&m);p.resize(n+1);std::iota(p.begin(),p.end(),0);for(int i=0;i<m;i++){int x,y;scanf("%d %d",&x,&y);x=f(x);y=f(y);if(x!=y)p[x]=y;}
std::vector<char>seen(n+1,0);std::vector<int>r;seen[f(1)]=1;for(int i=2;i<=n;i++){int c=f(i);if(!seen[c]){seen[c]=1;r.push_back(i);}}printf("%d\n",(int)r.size());for(int x:r)printf("1 %d\n",x);}
