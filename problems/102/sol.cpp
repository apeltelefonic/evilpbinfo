#include <bits/stdc++.h>
using namespace std;
typedef long long ll;const ll MOD=1000000007;
int main(){ios::sync_with_stdio(false);int n,m;cin>>n>>m;vector<vector<pair<int,int>>>G(n+1);for(int i=0;i<m;i++){int x,y,w;cin>>x>>y>>w;G[x].push_back({y,w});}
 vector<ll>D(n+1,-1),C(n+1,0);priority_queue<pair<ll,int>,vector<pair<ll,int>>,greater<>>pq;D[1]=0;C[1]=1;pq.push({0,1});
 while(!pq.empty()){auto[d,u]=pq.top();pq.pop();if(d!=D[u])continue;for(auto[w,c]:G[u]){ll nd=d+c;if(D[w]<0||nd<D[w]){D[w]=nd;C[w]=C[u];pq.push({nd,w});}else if(nd==D[w])C[w]=(C[w]+C[u])%MOD;}}
 if(D[n]<0)cout<<-1<<"\n";else cout<<D[n]<<" "<<C[n]<<"\n";}
