#include <bits/stdc++.h>
using namespace std;
int main(){ios::sync_with_stdio(false);int n,m;cin>>n>>m;vector<vector<pair<int,int>>>G(n+1);for(int i=0;i<m;i++){int x,y;cin>>x>>y;G[x].push_back({y,i});G[y].push_back({x,i});}
 vector<int>tin(n+1,0),low(n+1,0),pe(n+1,-1),it(n+1,0);int T=0,br=0;
 for(int s=1;s<=n;s++){if(tin[s])continue;vector<int>st={s};tin[s]=low[s]=++T;
  while(!st.empty()){int u=st.back();if(it[u]<(int)G[u].size()){auto[w,id]=G[u][it[u]++];if(id==pe[u])continue;if(tin[w])low[u]=min(low[u],tin[w]);else{tin[w]=low[w]=++T;pe[w]=id;st.push_back(w);}}
   else{st.pop_back();if(!st.empty()){int p=st.back();low[p]=min(low[p],low[u]);if(low[u]>tin[p])br++;}}}}
 cout<<br<<"\n";}
