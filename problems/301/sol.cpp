#include <cstdio>
#include <vector>
#include <queue>
#include <functional>
typedef long long ll;typedef std::pair<ll,int> PI;const ll INF=(ll)4e18;

int main(){int n,m,k;scanf("%d %d %d",&n,&m,&k);std::vector<std::vector<std::pair<int,ll>>>g(n+1);for(int i=0;i<m;i++){int x,y;ll c;scanf("%d %d %lld",&x,&y,&c);g[x].push_back({y,c});g[y].push_back({x,c});}
int S=k+1;std::vector<ll>d((n+1)*S,INF);std::priority_queue<PI,std::vector<PI>,std::greater<PI>>pq;d[1*S]=0;pq.push({0,1*S});
while(!pq.empty()){auto [dd,st]=pq.top();pq.pop();if(dd>d[st])continue;int u=st/S,j=st%S;for(auto&e:g[u]){int a=e.first*S+j;if(dd+e.second<d[a]){d[a]=dd+e.second;pq.push({d[a],a});}if(j<k){int b=e.first*S+j+1;if(dd<d[b]){d[b]=dd;pq.push({dd,b});}}}}
ll best=INF;for(int j=0;j<S;j++)best=std::min(best,d[n*S+j]);printf("%lld\n",best>=INF?-1:best);}
