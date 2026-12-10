#include <cstdio>
#include <vector>
#include <iostream>
#include <string>
int main(){int n,m;std::cin>>n>>m;std::vector<std::string>a(n);for(auto&s:a)std::cin>>s;std::vector<int>d(n*m,-1),q;
for(int i=0;i<n;i++)for(int j=0;j<m;j++)if(a[i][j]=='F'){d[i*m+j]=0;q.push_back(i*m+j);}int mx=0,di[]={1,-1,0,0},dj[]={0,0,1,-1};
for(size_t h=0;h<q.size();h++){int i=q[h]/m,j=q[h]%m;for(int k=0;k<4;k++){int x=i+di[k],y=j+dj[k];if(x<0||y<0||x>=n||y>=m||a[x][y]!='.'||d[x*m+y]>=0)continue;d[x*m+y]=d[q[h]]+1;if(d[x*m+y]>mx)mx=d[x*m+y];q.push_back(x*m+y);}}
int left=0;for(int i=0;i<n;i++)for(int j=0;j<m;j++)if(a[i][j]=='.'&&d[i*m+j]<0)left++;printf("%d %d\n",mx,left);}
