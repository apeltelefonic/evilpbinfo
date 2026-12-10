#include <cstdio>
#include <vector>
#include <string>
#include <iostream>
int main(){int n,m,k;std::cin>>n>>m>>k;std::vector<std::string>a(n);for(auto&s:a)std::cin>>s;
while(k--){std::vector<std::string>b=a;for(int i=0;i<n;i++)for(int j=0;j<m;j++){int c=0;for(int di=-1;di<=1;di++)for(int dj=-1;dj<=1;dj++){if(!di&&!dj)continue;int x=i+di,y=j+dj;if(x>=0&&y>=0&&x<n&&y<m&&a[x][y]=='#')c++;}
 b[i][j]=(a[i][j]=='#'?(c==2||c==3):c==3)?'#':'.';}a=b;}for(auto&s:a)puts(s.c_str());}
