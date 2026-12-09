#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(){ios::sync_with_stdio(false);int n,m;cin>>n>>m;const ll INF=LLONG_MAX/4;vector<vector<ll>>D(n+1,vector<ll>(n+1,INF));for(int i=1;i<=n;i++)D[i][i]=0;
 for(int i=0;i<m;i++){int x,y;ll w;cin>>x>>y>>w;D[x][y]=min(D[x][y],w);}
 for(int k=1;k<=n;k++)for(int i=1;i<=n;i++)if(D[i][k]<INF)for(int j=1;j<=n;j++)if(D[i][k]+D[k][j]<D[i][j])D[i][j]=D[i][k]+D[k][j];
 int q;cin>>q;string o;while(q--){int a,b;cin>>a>>b;o+=to_string(D[a][b]>=INF?-1:D[a][b]);o+='\n';}cout<<o;}
