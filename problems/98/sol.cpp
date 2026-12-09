#include <bits/stdc++.h>
using namespace std;
int main(){ios::sync_with_stdio(false);int n,m;cin>>n>>m;vector<vector<int>>G(n+1);for(int i=0;i<m;i++){int x,y;cin>>x>>y;G[x].push_back(y);}
 vector<int>col(n+1,0),it(n+1,0);
 for(int s=1;s<=n;s++){if(col[s])continue;vector<int>st={s};col[s]=1;
  while(!st.empty()){int u=st.back();if(it[u]<(int)G[u].size()){int w=G[u][it[u]++];if(col[w]==1){cout<<"DA\n";return 0;}if(!col[w]){col[w]=1;st.push_back(w);}}else{col[u]=2;st.pop_back();}}}
 cout<<"NU\n";}
