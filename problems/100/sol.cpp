#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(){ios::sync_with_stdio(false);int n,m,s;cin>>n>>m>>s;vector<vector<pair<int,int>>>G(n+1);for(int i=0;i<m;i++){int x,y,w;cin>>x>>y>>w;G[x].push_back({y,w});G[y].push_back({x,w});}
 vector<ll>D(n+1,-1);priority_queue<pair<ll,int>,vector<pair<ll,int>>,greater<>>pq;D[s]=0;pq.push({0,s});
 while(!pq.empty()){auto[d,u]=pq.top();pq.pop();if(d!=D[u])continue;for(auto[w,c]:G[u])if(D[w]<0||D[w]>d+c){D[w]=d+c;pq.push({D[w],w});}}
 string o;for(int i=1;i<=n;i++){o+=to_string(D[i]);o+=i<n?' ':'\n';}cout<<o;}
