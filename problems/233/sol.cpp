#include <cstdio>
#include <vector>
int main(){int n,m,x;scanf("%d %d %d",&n,&m,&x);std::vector<std::vector<int>>g(n+1);for(int i=0;i<m;i++){int a,b;scanf("%d %d",&a,&b);g[a].push_back(b);}
std::vector<char>v(n+1,0);std::vector<int>st{x};v[x]=1;int c=0;while(!st.empty()){int u=st.back();st.pop_back();c++;for(int y:g[u])if(!v[y]){v[y]=1;st.push_back(y);}}printf("%d\n",c);}
