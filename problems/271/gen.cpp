#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*787);
if(t==1){puts("4 3 2\n1 2\n2 3\n3 4\n2 1");return 0;}
if(t==2){puts("1 1 1\n1 1\n1");return 0;}
int n=t<5?8:200000,m=t<5?12:200000,q=t<5?12:t==5?200000:t==6?1000:100000;if(t==7)n=100000;if(t==8){n=200000;m=199999;}
printf("%d %d %d\n",n,m,q);for(int i=0;i<m;i++){int x,y;if(t==8){x=i+1;y=i+2;}else{x=r()%n+1;y=r()%n+1;}printf("%d %d\n",x,y);}
vector<int>id(m);iota(id.begin(),id.end(),1);shuffle(id.begin(),id.end(),r);for(int i=0;i<q;i++)printf("%d ",id[i]);puts("");}
