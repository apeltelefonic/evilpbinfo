#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n;scanf("%d",&n);std::vector<long long>w(n+1);for(int i=1;i<=n;i++)scanf("%lld",&w[i]);std::vector<std::vector<int>>g(n+1);for(int i=1;i<n;i++){int x,y;scanf("%d %d",&x,&y);g[x].push_back(y);g[y].push_back(x);}
std::vector<int>ord{1},par(n+1,0);par[1]=-1;for(size_t h=0;h<ord.size();h++)for(int y:g[ord[h]])if(y!=par[ord[h]]){par[y]=ord[h];ord.push_back(y);}
std::vector<long long>a(n+1,0),b(n+1,0);for(int i=n-1;i>=0;i--){int u=ord[i];a[u]+=w[u];if(par[u]>0){a[par[u]]+=b[u];b[par[u]]+=std::max(a[u],b[u]);}}printf("%lld\n",std::max(a[1],b[1]));}
