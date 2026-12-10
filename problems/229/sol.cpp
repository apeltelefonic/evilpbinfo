#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<int>>g(n+1);for(int i=0;i<m;i++){int x,y;scanf("%d %d",&x,&y);g[x].push_back(y);g[y].push_back(x);}
std::vector<int>d(n+1,-1),q;d[1]=0;q.push_back(1);for(size_t h=0;h<q.size();h++)for(int y:g[q[h]])if(d[y]<0){d[y]=d[q[h]]+1;q.push_back(y);}for(int i=1;i<=n;i++)printf("%d ",d[i]);puts("");}
