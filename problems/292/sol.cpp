#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<long long>d(n+1);for(int i=1;i<=n;i++)scanf("%lld",&d[i]);std::vector<std::vector<int>>g(n+1);std::vector<int>in(n+1,0);for(int i=0;i<m;i++){int a,b;scanf("%d %d",&a,&b);g[a].push_back(b);in[b]++;}
std::vector<int>q;for(int i=1;i<=n;i++)if(!in[i])q.push_back(i);std::vector<long long>es(n+1,0);for(size_t h=0;h<q.size();h++){int u=q[h];for(int y:g[u]){es[y]=std::max(es[y],es[u]+d[u]);if(--in[y]==0)q.push_back(y);}}
long long T=0;for(int i=1;i<=n;i++)T=std::max(T,es[i]+d[i]);std::vector<long long>lf(n+1,T);for(int k=n-1;k>=0;k--){int u=q[k];for(int y:g[u])lf[u]=std::min(lf[u],lf[y]-d[y]);}
int c=0;for(int i=1;i<=n;i++)if(lf[i]-d[i]==es[i])c++;printf("%lld %d\n",T,c);}
