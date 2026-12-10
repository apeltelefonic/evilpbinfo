#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<std::vector<int>>g(n+1);for(int i=1;i<n;i++){int x,y;scanf("%d %d",&x,&y);g[x].push_back(y);g[y].push_back(x);}int u,v;scanf("%d %d",&u,&v);
std::vector<int>par(n+1,0),q{v};par[v]=v;for(size_t h=0;h<q.size();h++)for(int y:g[q[h]])if(!par[y]){par[y]=q[h];q.push_back(y);}for(int x=u;;x=par[x]){printf("%d ",x);if(x==v)break;}puts("");}
