#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*797);
if(t==1){puts("5 3\n1 2\n3 4\n2 3");return 0;}
if(t==2){puts("1 1\n1 1");return 0;}
int n=t<5?10:200000,m=t<5?10:200000;if(t==6)n=1000;printf("%d %d\n",n,m);
for(int i=0;i<m;i++){int x,y;if(t==5){x=(2*i)%n+1;y=x%n+1;}else if(t==7){x=1;y=i%n+1;}else{x=r()%n+1;y=r()%n+1;}printf("%d %d\n",x,y);}}
