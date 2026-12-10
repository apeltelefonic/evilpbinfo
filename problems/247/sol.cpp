#include <cstdio>
#include <vector>
#include <algorithm>
int n;std::vector<std::vector<int>>g;
std::vector<int> bfs(int s,std::vector<int>&par){std::vector<int>d(n+1,-1),q{s};d[s]=0;par.assign(n+1,0);for(size_t h=0;h<q.size();h++)for(int y:g[q[h]])if(d[y]<0){d[y]=d[q[h]]+1;par[y]=q[h];q.push_back(y);}return d;}
int main(){scanf("%d",&n);g.resize(n+1);for(int i=1;i<n;i++){int x,y;scanf("%d %d",&x,&y);g[x].push_back(y);g[y].push_back(x);}std::vector<int>par;
auto d1=bfs(1,par);int a=std::max_element(d1.begin()+1,d1.end())-d1.begin();auto d2=bfs(a,par);int b=std::max_element(d2.begin()+1,d2.end())-d2.begin();int L=d2[b];
std::vector<int>path;for(int x=b;x!=a;x=par[x])path.push_back(x);path.push_back(a);std::vector<int>c;c.push_back(path[L/2]);if(L%2)c.push_back(path[L/2+1]);std::sort(c.begin(),c.end());for(int x:c)printf("%d ",x);puts("");}
