#include <bits/stdc++.h>
using namespace std;
int main(){ios::sync_with_stdio(false);int n;cin>>n;vector<string>g(n);for(auto&s:g)cin>>s;int a,b,c,d;cin>>a>>b>>c>>d;a--;b--;c--;d--;
 vector<int>D(n*n,-1);queue<int>q;D[a*n+b]=0;q.push(a*n+b);int dx[]={1,2,2,1,-1,-2,-2,-1},dy[]={2,1,-1,-2,-2,-1,1,2};
 while(!q.empty()){int u=q.front();q.pop();int x=u/n,y=u%n;for(int k=0;k<8;k++){int i=x+dx[k],j=y+dy[k];if(i<0||j<0||i>=n||j>=n||g[i][j]=='#')continue;int w=i*n+j;if(D[w]<0){D[w]=D[u]+1;q.push(w);}}}
 cout<<D[c*n+d]<<"\n";}
