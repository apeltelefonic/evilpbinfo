#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<int>>g(n+1);std::vector<int>in(n+1,0);for(int i=0;i<m;i++){int a,b;scanf("%d %d",&a,&b);g[a].push_back(b);in[b]++;}
std::vector<int>q;for(int i=1;i<=n;i++)if(!in[i])q.push_back(i);std::vector<long long>d(n+1,0);d[1]=1;const long long M=1000000007;
for(size_t h=0;h<q.size();h++){int u=q[h];for(int y:g[u]){d[y]=(d[y]+d[u])%M;if(--in[y]==0)q.push_back(y);}}printf("%lld\n",d[n]);}
