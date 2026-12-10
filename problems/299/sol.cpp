#include <cstdio>
#include <vector>
#include <queue>
#include <functional>
typedef long long ll;typedef std::pair<ll,int> PI;const ll INF=(ll)4e18;

int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<std::pair<int,ll>>>g(n+1);for(int i=0;i<m;i++){int x,y;ll c;scanf("%d %d %lld",&x,&y,&c);g[x].push_back({y,c});}const ll M=1000000007;
std::vector<ll>d(n+1,INF),w(n+1,0);std::priority_queue<PI,std::vector<PI>,std::greater<PI>>pq;d[1]=0;w[1]=1;pq.push({0,1});
while(!pq.empty()){auto [dd,u]=pq.top();pq.pop();if(dd>d[u])continue;for(auto&e:g[u]){ll nd=dd+e.second;if(nd<d[e.first]){d[e.first]=nd;w[e.first]=w[u];pq.push({nd,e.first});}else if(nd==d[e.first])w[e.first]=(w[e.first]+w[u])%M;}}
if(d[n]>=INF)puts("-1 0");else printf("%lld %lld\n",d[n],w[n]);}
