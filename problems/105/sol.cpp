#include <bits/stdc++.h>
using namespace std;
int main(){ios::sync_with_stdio(false);int n,m;cin>>n>>m;vector<vector<int>>G(n+1),R(n+1);for(int i=0;i<m;i++){int x,y;cin>>x>>y;G[x].push_back(y);R[y].push_back(x);}
 vector<int>ord,it(n+1,0);vector<char>V(n+1,0);
 for(int s=1;s<=n;s++){if(V[s])continue;vector<int>st={s};V[s]=1;while(!st.empty()){int u=st.back();if(it[u]<(int)G[u].size()){int w=G[u][it[u]++];if(!V[w]){V[w]=1;st.push_back(w);}}else{ord.push_back(u);st.pop_back();}}}
 vector<int>comp(n+1,0);int cnt=0,mx=0;
 for(int i=n-1;i>=0;i--){int s=ord[i];if(comp[s])continue;cnt++;int sz=0;vector<int>st={s};comp[s]=cnt;while(!st.empty()){int u=st.back();st.pop_back();sz++;for(int w:R[u])if(!comp[w]){comp[w]=cnt;st.push_back(w);}}mx=max(mx,sz);}
 cout<<cnt<<" "<<mx<<"\n";}
