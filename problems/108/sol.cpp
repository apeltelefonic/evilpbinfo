#include <bits/stdc++.h>
using namespace std;
int main(){ios::sync_with_stdio(false);int n,q;cin>>n>>q;const int L=17;vector<array<int,L+1>>up(n+1);vector<vector<int>>ch(n+1);int root=0;
 for(int i=1;i<=n;i++){int p;cin>>p;up[i][0]=p?p:i;if(p)ch[p].push_back(i);else root=i;}
 vector<int>d(n+1,0),ord={root};for(size_t k=0;k<ord.size();k++){int u=ord[k];for(int w:ch[u]){d[w]=d[u]+1;ord.push_back(w);}}
 for(int j=1;j<=L;j++)for(int i=1;i<=n;i++)up[i][j]=up[up[i][j-1]][j-1];
 string o;while(q--){int a,b;cin>>a>>b;if(d[a]<d[b])swap(a,b);int df=d[a]-d[b];for(int j=0;j<=L;j++)if(df>>j&1)a=up[a][j];
  if(a!=b){for(int j=L;j>=0;j--)if(up[a][j]!=up[b][j]){a=up[a][j];b=up[b][j];}a=up[a][0];}o+=to_string(a);o+='\n';}cout<<o;}
