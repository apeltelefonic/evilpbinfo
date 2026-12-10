#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<int>>g(n+1);std::vector<int>in(n+1,0);for(int i=0;i<m;i++){int a,b;scanf("%d %d",&a,&b);g[a].push_back(b);in[b]++;}
std::vector<int>q;for(int i=1;i<=n;i++)if(!in[i])q.push_back(i);for(size_t h=0;h<q.size();h++)for(int y:g[q[h]])if(--in[y]==0)q.push_back(y);puts((int)q.size()<n?"DA":"NU");}
