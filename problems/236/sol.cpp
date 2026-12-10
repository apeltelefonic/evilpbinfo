#include <cstdio>
#include <vector>
#include <algorithm>
int n,m,T;std::vector<std::vector<int>>g;std::vector<int>tin,low;std::vector<char>art;
void dfs(int u,int p){tin[u]=low[u]=++T;int ch=0;for(int y:g[u]){if(y==p)continue;if(tin[y])low[u]=std::min(low[u],tin[y]);else{dfs(y,u);low[u]=std::min(low[u],low[y]);if(p&&low[y]>=tin[u])art[u]=1;ch++;}}if(!p&&ch>1)art[u]=1;}
int main(){scanf("%d %d",&n,&m);g.resize(n+1);tin.assign(n+1,0);low.assign(n+1,0);art.assign(n+1,0);for(int i=0;i<m;i++){int x,y;scanf("%d %d",&x,&y);g[x].push_back(y);g[y].push_back(x);}
for(int i=1;i<=n;i++)if(!tin[i])dfs(i,0);int c=0;for(int i=1;i<=n;i++)c+=art[i];printf("%d\n",c);for(int i=1;i<=n;i++)if(art[i])printf("%d ",i);puts("");}
