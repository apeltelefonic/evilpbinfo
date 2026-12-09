#include <bits/stdc++.h>
using namespace std;
int main(){ios::sync_with_stdio(false);int n,m;cin>>n>>m;vector<vector<int>>G(n+1);vector<int>in(n+1,0);for(int i=0;i<m;i++){int x,y;cin>>x>>y;G[x].push_back(y);in[y]++;}
 priority_queue<int,vector<int>,greater<int>>pq;for(int i=1;i<=n;i++)if(!in[i])pq.push(i);vector<int>o;
 while(!pq.empty()){int u=pq.top();pq.pop();o.push_back(u);for(int w:G[u])if(--in[w]==0)pq.push(w);}
 if((int)o.size()<n){cout<<"IMPOSIBIL\n";return 0;}string s;for(int x:o){s+=to_string(x);s+=' ';}s.pop_back();cout<<s<<"\n";}
