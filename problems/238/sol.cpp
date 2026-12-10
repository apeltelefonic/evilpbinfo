#include <cstdio>
#include <vector>
#include <deque>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<std::pair<int,int>>>g(n+1);for(int i=0;i<m;i++){int x,y,c;scanf("%d %d %d",&x,&y,&c);g[x].push_back({y,c});}
std::vector<int>d(n+1,-1);std::vector<char>done(n+1,0);std::deque<int>q{1};d[1]=0;while(!q.empty()){int u=q.front();q.pop_front();if(done[u])continue;done[u]=1;
 for(auto&e:g[u]){int nd=d[u]+e.second;if(d[e.first]<0||nd<d[e.first]){d[e.first]=nd;if(e.second)q.push_back(e.first);else q.push_front(e.first);}}}printf("%d\n",d[n]);}
