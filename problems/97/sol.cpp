#include <bits/stdc++.h>
using namespace std;
int main(){ios::sync_with_stdio(false);int n,m,s;cin>>n>>m>>s;vector<vector<int>>G(n+1);for(int i=0;i<m;i++){int x,y;cin>>x>>y;G[x].push_back(y);}
 vector<char>V(n+1,0);vector<int>st={s};V[s]=1;while(!st.empty()){int u=st.back();st.pop_back();for(int w:G[u])if(!V[w]){V[w]=1;st.push_back(w);}}
 string o;int cnt=0;for(int i=1;i<=n;i++)if(V[i]&&i!=s){cnt++;o+=to_string(i);o+=' ';}
 cout<<cnt<<"\n";if(cnt){o.pop_back();cout<<o<<"\n";}}
