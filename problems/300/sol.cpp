#include <cstdio>
#include <vector>
#include <queue>
#include <functional>
#include <iostream>
#include <string>
typedef std::pair<int,int> PI;
int main(){int n,m;std::cin>>n>>m;std::vector<std::string>a(n);for(auto&s:a)std::cin>>s;std::vector<int>d(n*m,1<<30);std::priority_queue<PI,std::vector<PI>,std::greater<PI>>pq;d[0]=a[0][0]-'0';pq.push({d[0],0});int di[]={1,-1,0,0},dj[]={0,0,1,-1};
while(!pq.empty()){auto [dd,u]=pq.top();pq.pop();if(dd>d[u])continue;int i=u/m,j=u%m;for(int k=0;k<4;k++){int x=i+di[k],y=j+dj[k];if(x<0||y<0||x>=n||y>=m)continue;int nd=dd+a[x][y]-'0';if(nd<d[x*m+y]){d[x*m+y]=nd;pq.push({nd,x*m+y});}}}printf("%d\n",d[n*m-1]);}
