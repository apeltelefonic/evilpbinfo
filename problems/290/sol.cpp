#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<std::pair<int,long long>>>g(n+1);std::vector<int>in(n+1,0);for(int i=0;i<m;i++){int a,b;long long c;scanf("%d %d %lld",&a,&b,&c);g[a].push_back({b,c});in[b]++;}
std::vector<int>q;for(int i=1;i<=n;i++)if(!in[i])q.push_back(i);std::vector<long long>d(n+1,0);long long best=0;
for(size_t h=0;h<q.size();h++){int u=q[h];best=std::max(best,d[u]);for(auto&e:g[u]){d[e.first]=std::max(d[e.first],d[u]+e.second);if(--in[e.first]==0)q.push_back(e.first);}}printf("%lld\n",best);}
