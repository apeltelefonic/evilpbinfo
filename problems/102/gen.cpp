#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*102+19);
 if(t==1){puts("5 7\n1 2 2\n1 3 1\n3 2 1\n2 5 3\n3 4 2\n4 5 2\n2 4 2");return 0;}
 if(t==2){puts("1 0");return 0;}
 if(t==10){ // lant de "romburi": numar urias de drumuri minime
  int k=49999;int n=2*k+1;printf("%d %d\n",n,4*k);for(int i=0;i<k;i++){int a=2*i+1,b=2*i+2,d=2*i+3;printf("%d %d 1\n%d %d 1\n%d %d 2\n%d %d 1\n",a,b,b,d,a,d,a,b);}return 0;}
 int n=t<=4?8:t<=6?1000:100000;int m=t<=4?14:t<=6?5000:200000;int W=t==9?1000000000:(t%2?3:10);
 if(t==4)m=3;
 printf("%d %d\n",n,m);for(int i=0;i<m;i++){int x=r()%n+1,y=r()%n+1;if(t>=5&&t!=8&&i<n-1){x=i+1;y=i+2;}printf("%d %d %d\n",x,y,(int)(r()%W+1));}}
