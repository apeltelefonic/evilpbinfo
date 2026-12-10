#include <cstdio>
#include <vector>
#include <queue>
#include <functional>
typedef long long ll;typedef std::pair<ll,int> PI;const ll INF=(ll)4e18;

int main(){int n,m,k;scanf("%d %d %d",&n,&m,&k);std::vector<ll>d(n+1,INF);std::priority_queue<PI,std::vector<PI>,std::greater<PI>>pq;for(int i=0;i<k;i++){int s;scanf("%d",&s);d[s]=0;pq.push({0,s});}
std::vector<std::vector<std::pair<int,ll>>>g(n+1);for(int i=0;i<m;i++){int x,y;ll c;scanf("%d %d %lld",&x,&y,&c);g[x].push_back({y,c});g[y].push_back({x,c});}
while(!pq.empty()){auto [dd,u]=pq.top();pq.pop();if(dd>d[u])continue;for(auto&e:g[u])if(dd+e.second<d[e.first]){d[e.first]=dd+e.second;pq.push({d[e.first],e.first});}}for(int i=1;i<=n;i++)printf("%lld ",d[i]>=INF?-1:d[i]);puts("");}
