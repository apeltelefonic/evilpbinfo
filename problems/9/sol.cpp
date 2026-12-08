#include <iostream>
#include <vector>
#include <string>
#include <queue>
int main(){ std::ios::sync_with_stdio(false); int n,m; std::cin>>n>>m; std::vector<std::string> g(n); for(auto&s:g) std::cin>>s;
 const int INF=1e9; std::vector<int> F(n*m,INF), D(n*m,INF); std::queue<int> q; int S=-1,E=-1;
 for(int i=0;i<n;i++) for(int j=0;j<m;j++){ char ch=g[i][j]; if(ch=='F'){F[i*m+j]=0;q.push(i*m+j);} if(ch=='S')S=i*m+j; if(ch=='E')E=i*m+j; }
 int dx[]={1,-1,0,0}, dy[]={0,0,1,-1};
 while(!q.empty()){ int u=q.front(); q.pop(); int x=u/m,y=u%m; for(int k=0;k<4;k++){ int a=x+dx[k],b=y+dy[k]; if(a<0||b<0||a>=n||b>=m||g[a][b]=='#') continue; int w=a*m+b; if(F[w]>F[u]+1){F[w]=F[u]+1;q.push(w);} } }
 D[S]=0; q.push(S);
 while(!q.empty()){ int u=q.front(); q.pop(); int x=u/m,y=u%m; for(int k=0;k<4;k++){ int a=x+dx[k],b=y+dy[k]; if(a<0||b<0||a>=n||b>=m||g[a][b]=='#') continue; int w=a*m+b; int t=D[u]+1; if(D[w]!=INF||t>=F[w]) continue; D[w]=t; q.push(w);} }
 if(D[E]==INF) std::cout<<"ARZI\n"; else std::cout<<D[E]<<"\n"; }
