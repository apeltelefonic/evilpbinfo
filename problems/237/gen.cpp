#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*569);
if(t==1){puts("3 3\n1 2 4\n2 3 1\n1 3 7");return 0;}
if(t==2){puts("1 0");return 0;}
int n=t<5?6:100,m=t<5?10:t==5?99:t==6?300:t==7?1000:10000;printf("%d %d\n",n,m);
for(int i=0;i<m;i++){int x,y;if(t==5){x=i+1;y=i+2;}else{x=r()%n+1;y=r()%n+1;}int cst=t==9?1000000:r()%(t<5?10:1000000)+1;printf("%d %d %d\n",x,y,cst);}}
