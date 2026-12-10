#include <cstdio>
#include <vector>
#include <iostream>
#include <string>
int main(){int n,m;std::cin>>n>>m;std::vector<std::string>a(n);for(auto&s:a)std::cin>>s;std::vector<std::vector<int>>pl(26);int S=0,E=0;
for(int i=0;i<n;i++)for(int j=0;j<m;j++){char c=a[i][j];if(c=='S')S=i*m+j;else if(c=='E')E=i*m+j;else if(c>='a'&&c<='z')pl[c-'a'].push_back(i*m+j);}
std::vector<int>d(n*m,-1),q{S};d[S]=0;int di[]={1,-1,0,0},dj[]={0,0,1,-1};
for(size_t h=0;h<q.size();h++){int u=q[h],i=u/m,j=u%m;if(u==E)break;for(int k=0;k<4;k++){int x=i+di[k],y=j+dj[k];if(x<0||y<0||x>=n||y>=m||a[x][y]=='#'||d[x*m+y]>=0)continue;d[x*m+y]=d[u]+1;q.push_back(x*m+y);}
 char c=a[i][j];if(c>='a'&&c<='z'){int w=pl[c-'a'][0]==u?pl[c-'a'][1]:pl[c-'a'][0];if(d[w]<0){d[w]=d[u]+1;q.push_back(w);}}}
printf("%d\n",d[E]);}
