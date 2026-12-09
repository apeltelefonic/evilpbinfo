#include <bits/stdc++.h>
using namespace std;
int main(){ios::sync_with_stdio(false);int n,m,k;cin>>n>>m>>k;vector<vector<int>>G(n+1);vector<int>D(n+1,-1);queue<int>q;
 for(int i=0;i<k;i++){int x;cin>>x;if(D[x]<0){D[x]=0;q.push(x);}}
 for(int i=0;i<m;i++){int x,y;cin>>x>>y;G[x].push_back(y);G[y].push_back(x);}
 while(!q.empty()){int u=q.front();q.pop();for(int w:G[u])if(D[w]<0){D[w]=D[u]+1;q.push(w);}}
 int mx=0;for(int i=1;i<=n;i++){if(D[i]<0){cout<<-1<<"\n";return 0;}mx=max(mx,D[i]);}cout<<mx<<"\n";}
