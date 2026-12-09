#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*95+7);
 if(t==1){puts("5\n.....\n.#...\n.....\n...#.\n.....\n1 1 5 5");return 0;}
 int n=t==2?1:t<=4?8:t<=6?100:1000; int wall=t==5?60:t==9?40:20;
 vector<string>g(n,string(n,'.'));for(auto&s:g)for(auto&ch:s)if((int)(r()%100)<wall)ch='#';
 int a=r()%n,b=r()%n,x=r()%n,y=r()%n; if(t==10){a=0;b=0;x=n-1;y=n-1;wall=0;} if(t==3&&n>1){a=0;b=0;x=0;y=1;}
 g[a][b]='.';g[x][y]='.';
 printf("%d\n",n);for(auto&s:g)printf("%s\n",s.c_str());printf("%d %d %d %d\n",a+1,b+1,x+1,y+1);}
