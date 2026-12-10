#include <cstdio>
#include <vector>
#include <queue>
#include <functional>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<int>>g(n+1);std::vector<int>in(n+1,0);for(int i=0;i<m;i++){int a,b;scanf("%d %d",&a,&b);g[a].push_back(b);in[b]++;}
std::priority_queue<int,std::vector<int>,std::greater<int>>pq;for(int i=1;i<=n;i++)if(!in[i])pq.push(i);std::vector<int>o;while(!pq.empty()){int u=pq.top();pq.pop();o.push_back(u);for(int y:g[u])if(--in[y]==0)pq.push(y);}
if((int)o.size()<n){puts("-1");return 0;}for(int x:o)printf("%d ",x);puts("");}
