#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*521);
if(t==1){puts("3 5\nSa#.E\n###.#\n..a..");return 0;}
if(t==2){puts("1 2\nSE");return 0;}
if(t==3){puts("1 3\nS#E");return 0;}
int n=t<5?10:1000,m=t<5?12:1000;vector<string>g(n,string(m,'.'));int wall=t==5?0:t==6?2:3;
for(auto&s:g)for(auto&ch:s)if(wall&&r()%wall==0)ch='#';
bool snake=t==7||t==8;
if(snake)for(int i=0;i<n;i++)for(int j=0;j<m;j++)g[i][j]=(i%2==1&&!((i%4==1&&j==m-1)||(i%4==3&&j==0)))?'#':'.';
auto fr=[&](){while(1){int i=r()%n,j=r()%m;if(g[i][j]=='.'||g[i][j]=='#'){g[i][j]='.';return make_pair(i,j);}}};
if(snake){g[0][0]='S';if(t==7)g[n-2][m-1]='E';else g[n-2][0]='E';g[0][1]='z';g[n-2][m-2]='z';}
else{auto s=fr();g[s.first][s.second]='S';auto e=fr();g[e.first][e.second]='E';}
int P=t<5?3:snake?25:26;if(t==6)P=5;for(int k=0;k<P;k++)for(int z=0;z<2;z++){auto p=fr();g[p.first][p.second]='a'+k;}
printf("%d %d\n",n,m);for(auto&x:g)puts(x.c_str());}
