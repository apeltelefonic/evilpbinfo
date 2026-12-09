#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*101+17);
 if(t==1){puts("4 5\n1 2 5\n2 3 1\n1 3 9\n3 4 2\n4 1 1\n3\n1 3\n4 2\n2 2");return 0;}
 int n=t==2?1:t<=4?6:t<=6?40:100;int m=t==2?0:t<=4?8:t<=6?200:(t==7?150:10000);int q=t==2?1:t<=4?10:t<=6?500:100000;
 printf("%d %d\n",n,m);for(int i=0;i<m;i++){int x=r()%n+1,y=r()%n+1;printf("%d %d %d\n",x,y,(int)(r()%(t>=9?1000000000:1000)+1));}
 printf("%d\n",q);for(int i=0;i<q;i++)printf("%d %d\n",(int)(r()%n+1),(int)(r()%n+1));}
