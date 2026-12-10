#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*509);
if(t==1){puts("3 4\nF..#\n.#..\n...F");return 0;}
if(t==2){puts("1 1\nF");return 0;}
int n=t<5?8:1000,m=t<5?9:1000;printf("%d %d\n",n,m);vector<string>g(n,string(m,'.'));
int wall=t==5?0:t==6?2:t==7?4:3;for(auto&s:g)for(auto&ch:s)if(wall&&r()%wall==0)ch='#';
if(t==8){for(int i=0;i<n;i++)for(int j=0;j<m;j++)g[i][j]=(i%2==1&&!((i%4==1&&j==m-1)||(i%4==3&&j==0)))?'#':'.';}
int f=t==9?50:t==10?1:3;if(t==8)f=1;for(int k=0;k<f;k++)g[r()%n][r()%m]='F';if(t==8)g[0][0]='F';
for(auto&s:g)puts(s.c_str());}
