#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int n;vector<vector<pair<int,int>>>G;
pair<ll,int> far(int s){vector<ll>d(n+1,-1);vector<int>q={s};d[s]=0;pair<ll,int>b={0,s};for(size_t k=0;k<q.size();k++){int u=q[k];if(d[u]>b.first)b={d[u],u};for(auto[w,c]:G[u])if(d[w]<0){d[w]=d[u]+c;q.push_back(w);}}return b;}
int main(){ios::sync_with_stdio(false);cin>>n;G.resize(n+1);for(int i=1;i<n;i++){int x,y,w;cin>>x>>y>>w;G[x].push_back({y,w});G[y].push_back({x,w});}
 cout<<far(far(1).second).first<<"\n";}
